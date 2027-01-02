import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Reel, LEN} from './Reel';
registerRoot(() => <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={Math.round(LEN * 30)} />);
