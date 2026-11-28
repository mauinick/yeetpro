
PRAGMA foreign_keys=ON;
INSERT OR IGNORE INTO users (username, email, password_hash, totp_secret, created_at)
VALUES ('YeetTest', 'test@yeetpro.local', '000f9cd4e4e4b7b018e18c6ffb6a6d0a165d63f38ea030d31ce7b369e8cb23ac867af0eef3f7e0763147262df3aef8921ed86aaef5ba0928d837f55cd8ad0253', NULL, strftime('%s', 'now'));
