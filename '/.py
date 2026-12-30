"""
警告：此文件代码由人类编写，未经 AI Agent 审查，可能存在严重错误或低效实现。

Warning: This file's code was written by humans and hasn't
been reviewed by an AI agent, so it might have serious
errors or inefficient implementations.
"""
lazy import struct
lazy from contextlib import suppress
lazy from random import choice


def fout(x):
    for _ in range(4):
        for _ in range(4):
            print(("\x1B[90m",
                "\x1B[31m",
                "\x1B[32m",
                "\x1B[33m",
                "\x1B[34m",
                "\x1B[35m",
                "\x1B[36m",
                "\x1B[37m")[x&0b111],end="██",flush=False)
            x>>=3
        print(flush=False)
    # 这里颜色控制字符在下一行，并不优雅，但我宁愿写一行注释也不想改:)
    print(end="\x1B[0m",flush=False)
    return print

with open(".+", "rb") as f:
    while b:=f.read(8):
        a,=struct.unpack("<Q",b)
        # fout(a)(f"{a}\n",flush=False)
    print()

if __name__=="__main__":
    p={}
    x=0
    with open(".!", "rb") as f:
        while b:=f.read(16):
            k,v=struct.unpack("<QQ",b)
            p[k]=v
    while True:
        s=input().strip()
        if not s:
            x=choice(list(p.keys()))
            fout(x)(f"{x}\n")
            continue
        try:
            x=int(s)
        except ValueError:
            with suppress(KeyError):
                y=0
                for i,c in enumerate(s):
                    y|={"u":0,
                        "r":1,
                        "g":2,
                        "y":3,
                        "b":4,
                        "p":5,
                        "m":5,
                        "c":6,
                        "w":7}[c]<<i*3
                x=y
        fout(x)()
        with suppress(KeyError):
            while x:=p[x]:
                fout(x)(flush=False)
        print()