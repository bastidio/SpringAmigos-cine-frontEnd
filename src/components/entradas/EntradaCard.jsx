// Fila con letra + número, como en el mapa de butacas (fila 3, número 5 → C5).
const nombreButaca = (entrada) => String.fromCharCode(64 + entrada.fila) + entrada.numero;

// Una tarjeta por grupo: las entradas de una misma compra para la misma función.
const EntradaCard = ({ grupo, formatearFecha, formatearMoneda }) => {
  const { entradas } = grupo;
  const varias = entradas.length > 1;
  const total = entradas.reduce((suma, entrada) => suma + Number(entrada.precio), 0);

  const tarjeta = (
    <article className="entrada-card">
      <div className="entrada-card__cabecera">
        <div className="entrada-card__etiquetas">
          <span className="etiqueta etiqueta--dorada">Confirmada</span>
          {varias && <span className="entrada-card__cantidad">{entradas.length} entradas</span>}
        </div>
        <span className="entrada-card__horario">
          {formatearFecha(grupo.horario)}
        </span>
      </div>

      <div className="entrada-card__cuerpo">
        <h2 className="entrada-card__pelicula">{grupo.pelicula}</h2>
        <p className="entrada-card__sala">Sala {grupo.sala || '—'}</p>
      </div>

      <hr className="entrada-card__separador" />

      <div className="entrada-card__datos">
        <div className="entrada-card__dato">
          <span className="entrada-card__etiqueta">{varias ? 'Butacas' : 'Butaca'}</span>
          <strong className="entrada-card__valor">
            {entradas.map(nombreButaca).join(', ')}
          </strong>
        </div>

        <div className="entrada-card__dato">
          <span className="entrada-card__etiqueta">{varias ? 'Orden' : 'Entrada'}</span>
          <strong className="entrada-card__valor">#{varias ? grupo.ordenId : entradas[0].id}</strong>
        </div>

        <div className="entrada-card__dato entrada-card__dato--derecha">
          <span className="entrada-card__etiqueta">Total</span>
          <strong className="entrada-card__precio">
            {formatearMoneda(total)}
          </strong>
        </div>
      </div>
    </article>
  );

  // Con varias entradas, dos capas detrás simulan tarjetas apiladas (ver .entrada-pila en Entradas.css).
  if (!varias) return tarjeta;
  return <div className="entrada-pila">{tarjeta}</div>;
};

export default EntradaCard;
