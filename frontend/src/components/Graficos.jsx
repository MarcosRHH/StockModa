import { useEffect, useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, LineChart, Line,
} from 'recharts';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../api.js';

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const etiquetaMes = (m) => `${MESES[Number(m.slice(5, 7)) - 1]} ${m.slice(2, 4)}`;

/** Gráficos estadísticos: stock por categoría y ventas por mes (datos agrupados en el backend). */
export default function Graficos() {
  const { productos, categorias, ventas } = useApp();
  const [mensuales, setMensuales] = useState([]);

  useEffect(() => {
    api('/ventas/estadisticas').then((d) => setMensuales(d.map((x) => ({ mes: etiquetaMes(x.mes), total: x.total })))).catch(() => {});
  }, [ventas.length]);

  const stockPorCategoria = useMemo(
    () => categorias.filter((c) => c.activo).map((c) => ({
      categoria: c.nombre,
      stock: productos.filter((p) => p.activo && p.categoriaId === c.id).reduce((s, p) => s + p.stock, 0),
    })),
    [categorias, productos]
  );

  return (
    <div className="grid2">
      <div className="card">
        <h3>Stock por categoría</h3>
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stockPorCategoria}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="categoria" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Bar dataKey="stock" fill="#6d4aff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="card">
        <h3>Ventas mensuales (Bs)</h3>
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mensuales}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Line type="monotone" dataKey="total" stroke="#f0627a" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
