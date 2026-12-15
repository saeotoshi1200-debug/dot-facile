import zlib, struct

def png(n, chemin):
    fond = (41, 68, 119)
    rond = (185, 172, 216)
    lignes = b""
    for y in range(n):
        ligne = b"\x00"
        for x in range(n):
            dx, dy = x - n / 2, y - n / 2
            ligne += bytes(rond if dx * dx + dy * dy < (n * 0.28) ** 2 else fond)
        lignes += ligne

    def bloc(type_, data):
        c = struct.pack(">I", len(data)) + type_ + data
        return c + struct.pack(">I", zlib.crc32(type_ + data) & 0xffffffff)

    contenu = (b"\x89PNG\r\n\x1a\n"
               + bloc(b"IHDR", struct.pack(">IIBBBBB", n, n, 8, 2, 0, 0, 0))
               + bloc(b"IDAT", zlib.compress(lignes))
               + bloc(b"IEND", b""))
    open(chemin, "wb").write(contenu)

png(192, "icon-192.png")
png(512, "icon-512.png")