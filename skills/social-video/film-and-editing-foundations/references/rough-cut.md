# Judging a rough cut

## Stages
Assembly (whole story, fewest cuts, still frames are enough), rough cut (each scene works alone), main edit (scenes work together, key sound enters), fine cut (exact frames). After the fine cut nothing moves. [Reich] Show the owner the assembly or stills when he asked for approval, not a polished half.

## Passes, in this order
Do not fix in pass 1 what may be deleted in pass 2. First view: no pausing, notes only. [Reich]
1. **Story**: gate 1, 2, 4, 5. Say the story from the sheet alone. Delete, reorder.
2. **Length**: where did new information stop? Cut the start of each shot until it hurts, then give back 2 frames [working]. Cut the end when the information is in.
3. **Eye**: mark the focal point on the last frame before and the first frame after each cut.
4. **Cuts and rhythm**: list shot lengths as numbers. All alike, or the longest is the end card: fix.
5. **Motion**: count simultaneous movements per half second.
6. **Truth**: labels, names, numbers, states, pointer targets, frame by frame around each action.
7. **Polish**: type, colour, light.

When criteria fight, keep what comes first: meaning, then the feeling of the moment, then rhythm, then eye trace, then smooth continuity [working order; Walter Murch's published ranking puts emotion first, see his book].

## See it without eyes in real time
Windows, Git Bash. Output to the temp folder.

```bash
export PATH="$HOME/Assistant/tools/ffmpeg:$PATH"; V=video.mp4; O=C:/path/to/temp
T="drawtext=fontfile='C\:/Windows/Fonts/arial.ttf':text='%{pts\:flt}':fontsize=22:fontcolor=yellow:box=1:boxcolor=black"
# 1. story sheet, 2 frames a second (30 frames = 15 s; raise tile for longer)
ffmpeg -v error -y -i $V -vf "fps=2,scale=216:-2,$T,tile=10x3" $O/story.png
# 2. any cut or click, 10 frames a second. Times on the sheet count from the -ss value
ffmpeg -v error -y -ss 2.4 -t 1.6 -i $V -vf "fps=10,scale=240:-2,$T,tile=8x2" $O/cut.png
# 3. how much the picture changes, 10 numbers per line = 1 second per line
ffmpeg -hide_banner -i $V -vf "scale=270:-2,fps=10,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-" -an -f null - 2>/dev/null | grep -oE 'YAVG=[0-9.]+' | cut -d= -f2 | awk '{printf "%s ",$1; if(NR%10==0)print ""}'
# 4. quiet stretches
ffmpeg -hide_banner -i $V -af silencedetect=n=-38dB:d=0.15 -vn -f null - 2>&1 | grep silence_
```

Reading the change numbers: compare within one video only, since colour and size affect them. Long flat low stretch = a hold; ask "is this the proof?". Low stretch in the first second = dead hook. High for over a second with no cut = too much moves. Peaks at equal distances = template rhythm. A number near zero is not proof that the frame is boring: look at it.

The sheet hides stutter, real speed, sound and feeling. Say that in the report.

## Feedback format
`second | what the viewer gets | why it is a problem (gate no.) | smallest fix`. At most 7 notes, ordered by damage. If there are more than 7, the problem is in pass 1.
