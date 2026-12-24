# Computer Networks

Two projects for the **Computer Networks** course (Redes de Computadores) of the BSc in Computer Science and Engineering (LEI) at **NOVA FCT**.

Both are written in C with plain POSIX sockets, no external libraries.

None of the project code was written with AI. I wrote all of it myself, apart from the files provided by the course (marked below).

**Vladyslav Serhiychyk**

| Project | What it is | Transport | Grade |
| --- | --- | --- | --- |
| [proj1](proj1) | File mirrors with multicast discovery and Go-Back-N transfer | UDP | **19.5 / 20** |
| [proj2](proj2) | MiniMail, a small SMTP-like mail server and client | TCP | **19.75 / 20** |

## Project 1: UDP file mirrors

A file transfer system over UDP. The client doesn't need to know where the file is: it asks a multicast group (`WHOHAS`), the mirrors that have it answer (`IHAVE`), and the client downloads it in 1 KB blocks with a Go-Back-N sliding window. If the mirror in use stops answering, the client switches to the next one and carries on from the last confirmed block.

What it covers:
- A binary protocol, serialized field by field in network byte order, with every incoming packet validated before use.
- Multicast discovery (group `239.255.10.10`, port `30001`).
- Reliability on top of UDP: sliding window of 8 requests, 500 ms timeout, 5 attempts per block.
- Automatic fallback between mirrors.
- A single `select()` loop on the mirror for both the data and discovery sockets.

How to build and run: [proj1/README.md](proj1/README.md)

## Project 2: MiniMail

A mail server and client that talk a small SMTP-like text protocol over TCP (`HELO`, `MAIL FROM`, `RCPT TO`, `DATA`, `QUIT`), plus `USER`, `LIST` and `FETCH` to read a mailbox, and `ATTACH` for binary attachments.

What it covers:
- Many clients at once in a single process, with `select()` and one session state per connection (up to 32).
- Line-based framing on a byte stream, and binary-safe transfer of attachments with a declared size.
- Mail to another server (`user@<other-ip>`) is queued and delivered by a separate relay thread, with retries every 5 s (up to 5 attempts), so the main loop never waits for another machine.
- Size limits on bodies and attachments so a client can't make the server grow without bound.

How to build and run: [proj2/README.md](proj2/README.md)

## Repository structure

```
proj1/
  mirror.c        mirror (server): serves files, answers WHOHAS and GetRequests
  client.c        client: discovery, Go-Back-N download, fallback
  protocol.c/.h   message formats, serialize / parse
  blockfile.c/.h  block file I/O (provided by the course)
  window.c/.h     sliding window bookkeeping (provided by the course)
proj2/
  mailserver.c    mail server: sessions with select(), mailbox commands, relay thread
  mailclient.c    mail client: send, list, fetch
  fileserver.c    standalone TCP file receiver, one client at a time
  outqueue.c/.h   thread-safe relay queue (provided by the course)
  cli.h           client prompts (provided by the course)
```

Project 2 also needs the course-provided `mailbox` library (`mailbox.h`, `mailbox.c`) and `cli.c` to build, which are not in this repository.

## Known limitations

Both projects were built for the course and follow the lab specification. The points below were **not part of what the assignments asked for**, so they weren't implemented. They're what would have to change before using either system outside a lab.

### Project 1

- **No security.** There is no authentication or encryption. Any host on the network can ask for any file in the mirror's directory, and the client only checks the sender's IP and port, which can be spoofed over UDP.
- **No end-to-end integrity check.** Only UDP's checksum protects the data. There is no hash of the whole file, so if two mirrors hold different versions of the same file name, a fallback in the middle of a transfer can mix them.
- **Local network only.** Discovery uses IPv4 multicast with the default TTL, so it doesn't leave the local network. There is no IPv6.
- **Fixed timing.** The window (8), timeout (500 ms) and number of attempts are constants. There is no RTT estimation or congestion control.
- **No rediscovery.** Mirrors are only found at the start. If every mirror in the list fails, the client gives up instead of asking the group again.
- **One mirror at a time.** The download uses a single mirror, even when several have the file.
- **File size.** Offsets are 32-bit, so files are limited to 4 GB.
- **Partial files.** A failed transfer leaves a partial file behind, and an existing file with the same name is overwritten.

### Project 2

- **No security.** There is no authentication: `MAIL FROM` is trusted as sent, and `USER` gives access to any mailbox without a password. Everything travels in plain text, with no TLS.
- **Blocking writes.** The server only uses `select()` for reading. Replies are sent with blocking writes, so a client that stops reading (for example during a large `FETCH`) can stall the whole server.
- **Simple relay.** Destinations must be IPv4 addresses, with no DNS or MX lookup, and the relay always connects to port 2525. A single relay thread delivers one message at a time, and `connect()` has no timeout of its own.
- **Queued mail is lost on restart.** The relay queue lives in memory. When delivery fails 5 times the message is dropped, and the sender isn't told.
- **One recipient per message**, and attachments are added to a message after it's stored, so a client that disconnects in the middle leaves the message without the rest of its attachments.
- **Fixed limits.** 32 clients at once, 16 MB per body and per attachment, and `LIST` shows at most 100 messages.
- **Not real SMTP.** The protocol borrows SMTP's commands, but `ATTACH`, `USER`, `LIST` and `FETCH` are its own, with no MIME, so it can't talk to real mail servers.
