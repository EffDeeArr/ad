# vid2/*.mp4 (cuty.js films them from the original at 1600x900) to the films the game plays
cd /home/claude/q3; for n in "$@"; do ffmpeg -y -v error -i vid2/$n.mp4 -c:v mpeg1video -q:v 5 -bf 2 -g 48 -trellis 2 -mbd rd -an -f mpeg1video vid2/$n.mpg && mv vid2/$n.mpg pk2/video/; done; ls -la pk2/video
