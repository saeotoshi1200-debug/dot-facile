import zlib, struct

FOND = (41, 68, 119)
LAV = (185, 172, 216)

def couleur(fx, fy):
    dx, dy = fx - 0.5, fy - 0.5
    if dx * dx + dy * dy > 0.38 ** 2:
        return FOND
    tige = 0.36 <= fx <= 0.43 and 0.30 <= fy <= 0.70
    r2 = (fx - 0.43) ** 2 + (fy - 0.50) ** 2
    arrondi = fx >= 0.43 and 0.13 ** 2 <= r2 <= 0.20 ** 2
    return FOND if (tige or arrondi) else LAV

def png(n, chemin):
    lignes = b""
    for y in range(n):
        ligne = b"\x00"
        for x in range(n):
            r = g = b = 0
            for sx in (0.25, 0.75):
                for sy in (0.25, 0.75):
                    c = couleur((x + sx) / n, (y + sy) / n)
                    r += c[0]; g += c[1]; b += c[2]
            ligne += bytes((r // 4, g // 4, b // 4))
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