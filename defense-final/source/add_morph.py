"""Add native PowerPoint Morph transitions to chosen slides of a .pptx.

Usage: python3 add_morph.py in.pptx out.pptx 5 6 11 14
A transition belongs to the slide being *entered*, so pass the second slide of each pair.
Objects whose names start with "!!" are matched by name across the two slides.
PowerPoint 2019 / Microsoft 365 play Morph; older versions and LibreOffice play the Fade fallback.
"""
import re
import sys
import zipfile

MORPH = (
    '<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">'
    '<mc:Choice xmlns:p159="http://schemas.microsoft.com/office/powerpoint/2015/09/main" Requires="p159">'
    '<p:transition xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" spd="slow" p14:dur="1500">'
    '<p159:morph option="byObject"/></p:transition></mc:Choice>'
    '<mc:Fallback><p:transition spd="slow"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>'
)

src, dst, *nums = sys.argv[1:]
targets = {f"ppt/slides/slide{n}.xml" for n in nums}
done = []
with zipfile.ZipFile(src) as zin, zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data = zin.read(item.filename)
        if item.filename in targets:
            xml = data.decode("utf-8")
            xml = re.sub(r"<p:transition[^>]*/>|<p:transition.*?</p:transition>", "", xml, flags=re.S)
            if "</p:clrMapOvr>" in xml:
                xml = xml.replace("</p:clrMapOvr>", "</p:clrMapOvr>" + MORPH, 1)
            else:
                xml = xml.replace("</p:cSld>", "</p:cSld>" + MORPH, 1)
            data = xml.encode("utf-8")
            done.append(item.filename)
        zout.writestr(item, data)
print("morph added to:", ", ".join(sorted(done)))
