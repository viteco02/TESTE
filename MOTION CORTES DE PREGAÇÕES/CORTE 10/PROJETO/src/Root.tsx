import React from 'react';
import {Composition} from 'remotion';
import {Corte, FPS, W, H, TOTAL} from './Corte';
export const Root: React.FC = () => (<>
  <Composition id="Corte10" component={Corte} durationInFrames={Math.round(TOTAL * FPS)} fps={FPS} width={W} height={H} />
  <Composition id="Corte10Mudo" component={() => <Corte muted />} durationInFrames={Math.round(TOTAL * FPS)} fps={FPS} width={W} height={H} />
</>);
