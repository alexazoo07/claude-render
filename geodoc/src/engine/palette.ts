// Semántica cromática fija para todo el documental (no improvisar colores por escena).
export const PALETTE = {
  oceanDeep: '#04101c',
  ocean: '#0a2236',
  petrol: '#1b4a5a',
  border: '#dff4ff', // fronteras blancas/azuladas
  highlight: '#ffd21f', // amarillo: información importante
  route: '#3dff8c', // verde luminoso: rutas y territorios destacados
  river: '#39c6ff',
  danger: '#ff3b30', // rojo: conflicto, contraste, advertencia
  cold: '#2fe6ff', // corrientes frías
  text: '#ffffff',
  textDim: 'rgba(255,255,255,0.72)',
  panel: 'rgba(6,14,24,0.72)',
};

export const FONTS = {
  display: '"Barlow Condensed", "Archivo", sans-serif', // titulares y cifras
  heavy: 'Montserrat, Inter, sans-serif', // nombres de países / etiquetas
  body: 'Inter, sans-serif', // textos secundarios
};
