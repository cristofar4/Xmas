#!/bin/bash
# encode.sh out.mp4 [video kbit/s] : the finished film, for phones and for posting. Two passes: 5700 makes about 45 MB
cd "$(dirname "$0")"; O=$(realpath -m "$1"); R=${2:-5700}; LOG=$(mktemp -d)/pass
VF="scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p"
V=(-frames:v 1800 -vf "$VF" -c:v libx264 -preset slow -b:v ${R}k -maxrate $((R * 5 / 2))k -bufsize $((R * 4))k -profile:v high -level 4.2 -passlogfile "$LOG" -x264-params "aq-mode=3:aq-strength=0.9:deblock=-1,-1:keyint=60:min-keyint=1:colorprim=bt709:transfer=bt709:colormatrix=bt709")
ffmpeg -v error -y -framerate 30 -i out/%04d.jpg "${V[@]}" -pass 1 -an -f null /dev/null && echo PASS1 && \
ffmpeg -v error -y -framerate 30 -i out/%04d.jpg -i snd/film.wav "${V[@]}" -pass 2 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
 -af volume=-0.7dB -c:a aac -b:a 384k -ar 48000 -movflags +faststart -metadata title="bitten, the launch film" "$O" && echo ENCODED && ls -la "$O"
