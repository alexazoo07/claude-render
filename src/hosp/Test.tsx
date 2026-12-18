import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import './Fonts';
import {Room, Cast} from './Room';
import {Ball} from './Ball';
import {Dlg, Counter, Card, Bubble} from './Ui';
export const Test: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Room f={f} tmin={14 * 60 + 15} night={0} closed={0} sill={['jp', 'fr', 'gb']} castTxt={0} />
      <div style={{position: 'absolute', left: 500, top: 555}}><Ball c="es" r={118} mood="sad" bandage lx={0.4} /></div>
      <Cast txt={1} />
      <div style={{position: 'absolute', left: 1050, top: 800}}><Ball c="ch" r={95} mood="closed" acc="nurse" /></div>
      <Card c="jp" name="Japón" msg="¡RECUPÉRATE PRONTO! ¡Y VEN A CORIA!" acc="headband" k={1} t={f} />
      <Counter cards={1} vis={0} pop={0} popV={0} />
      <Dlg who="jp" name="JAPÓN" col="#8fe3b0" words={'¡Konnichiwa, España! Recupérate pronto. Y vuelve a visitar Coria del Río cuando estés mejor.'.split(' ')} shown={14} />
      <Bubble txt="¡VOY DESDE..." k={1} kind="comment" />
    </AbsoluteFill>
  );
};
