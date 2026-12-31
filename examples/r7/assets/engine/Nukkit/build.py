"""Сборка и проверка на Java 17 с полным серверным JAR Cloudburst Nukkit."""
import argparse
import os
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("nukkit", type=Path, help="Путь к nukkit.jar")
parser.add_argument("--jdk", type=Path, default=os.getenv("JAVA_HOME"), help="Корень JDK 17")
args = parser.parse_args()


def jdk(name):
    if not args.jdk:
        return name
    return str(args.jdk.resolve() / "bin" / (name + (".exe" if os.name == "nt" else "")))


api = args.nukkit.resolve(strict=True)
resources = ROOT / "resources"
master = ROOT.parent / "screens.json"
if master.is_file():
    shutil.copyfile(master, resources / "screens.json")
output = ROOT / "R7Demo.jar"
with tempfile.TemporaryDirectory() as temp:
    classes = Path(temp) / "classes"
    classes.mkdir()
    sources = sorted((ROOT / "src").rglob("*.java")) + [ROOT / "test" / "Smoke.java"]
    subprocess.run([jdk("javac"), "-proc:none", "--release", "17", "-encoding", "UTF-8",
                    "-cp", str(api), "-d", str(classes), *map(str, sources)], check=True)
    subprocess.run([jdk("java"), "-ea", "-cp", os.pathsep.join([str(classes), str(api)]),
                    "r7.Smoke", str(resources / "screens.json"), temp], cwd=temp, check=True)
    with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as jar:
        for path in sorted(classes.rglob("*.class")):
            if not path.name.startswith("Smoke"):
                jar.write(path, path.relative_to(classes).as_posix())
        for asset in ["plugin.yml", "screens.json"]:
            jar.write(resources / asset, asset)
print(output)
