import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { mensajeDeError, SIN_CONEXION } from "./mensajeDeError";
import { cerrarSesion } from "./usuarioSlice";
import { confirmarCompra } from "./ordenesSlice";

const URL = "/productos";

export const fetchProductos = createAsyncThunk("productos/fetchProductos", async () => {
  const { data } = await axios.get(URL);
  return data;
});

export const fetchProductosAdmin = createAsyncThunk("productos/fetchProductosAdmin", async (sinDatos, { getState }) => {
  const token = getState().usuario.token;
  const { data } = await axios.get(`${URL}?incluirInactivos=true`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
});

export const createProducto = createAsyncThunk("productos/createProducto", async (producto, { getState, rejectWithValue }) => {
  const token = getState().usuario.token;
  const respuesta = await axios.post(URL, producto, {
    headers: { Authorization: `Bearer ${token}` },
    validateStatus: () => true,
  });
  if (respuesta.status >= 400) {
    return rejectWithValue(mensajeDeError(respuesta));
  }
  return respuesta.data;
});

export const updateProducto = createAsyncThunk("productos/updateProducto", async (producto, { getState, rejectWithValue }) => {
  const token = getState().usuario.token;
  const { id, ...datos } = producto;
  const respuesta = await axios.put(`${URL}/${id}`, datos, {
    headers: { Authorization: `Bearer ${token}` },
    validateStatus: () => true,
  });
  if (respuesta.status >= 400) {
    return rejectWithValue(mensajeDeError(respuesta));
  }
  return respuesta.data;
});

export const actualizarStock = createAsyncThunk("productos/actualizarStock", async ({ id, stock }, { getState, rejectWithValue }) => {
  const token = getState().usuario.token;
  const respuesta = await axios.patch(`${URL}/${id}/stock`, { stock }, {
    headers: { Authorization: `Bearer ${token}` },
    validateStatus: () => true,
  });
  if (respuesta.status >= 400) {
    return rejectWithValue(mensajeDeError(respuesta));
  }
  return respuesta.data;
});

export const reactivarProducto = createAsyncThunk("productos/reactivarProducto", async (id, { getState, rejectWithValue }) => {
  const token = getState().usuario.token;
  const respuesta = await axios.patch(`${URL}/${id}/reactivar`, null, {
    headers: { Authorization: `Bearer ${token}` },
    validateStatus: () => true,
  });
  if (respuesta.status >= 400) {
    return rejectWithValue(mensajeDeError(respuesta));
  }
  return respuesta.data;
});

export const deleteProducto = createAsyncThunk("productos/deleteProducto", async (id, { getState, rejectWithValue }) => {
  const token = getState().usuario.token;
  const respuesta = await axios.delete(`${URL}/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
    validateStatus: () => true,
  });
  if (respuesta.status >= 400) {
    return rejectWithValue(mensajeDeError(respuesta));
  }
  return id;
});

// Reemplaza el producto en la lista si ya estaba.
const reemplazar = (lista, producto) => {
  const index = lista.findIndex((p) => p.id === producto.id);
  if (index !== -1) lista[index] = producto;
};

const productosSlice = createSlice({
  name: "productos",
  initialState: {
    items: [], 
    itemsAdmin: [], // Lista del admin (incluye inactivos)
    itemsEstado: "inicial",
    itemsAdminEstado: "inicial",
    error: null,
    guardando: false,
    errorGuardar: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProductos.pending, (state) => {
        state.itemsEstado = "cargando";
        state.error = null;
      })
      .addCase(fetchProductos.fulfilled, (state, action) => {
        state.itemsEstado = "listo";
        state.items = action.payload;
      })
      .addCase(fetchProductos.rejected, (state) => {
        state.itemsEstado = "inicial";
        state.error = "No se pudieron cargar los productos.";
      })
      .addCase(fetchProductosAdmin.pending, (state) => {
        state.itemsAdminEstado = "cargando";
        state.error = null;
      })
      .addCase(fetchProductosAdmin.fulfilled, (state, action) => {
        state.itemsAdminEstado = "listo";
        state.itemsAdmin = action.payload;
      })
      .addCase(fetchProductosAdmin.rejected, (state) => {
        state.itemsAdminEstado = "inicial";
        state.error = "No se pudieron cargar los productos.";
      })
      .addCase(createProducto.pending, (state) => {
        state.guardando = true;
        state.errorGuardar = null;
      })
      .addCase(createProducto.fulfilled, (state, action) => {
        state.guardando = false;
        state.itemsAdmin = [...state.itemsAdmin, action.payload];
        state.itemsEstado = "inicial";
      })
      .addCase(createProducto.rejected, (state, action) => {
        state.guardando = false;
        state.errorGuardar = SIN_CONEXION;
        if (action.payload) state.errorGuardar = action.payload;
      })
      .addCase(updateProducto.pending, (state) => {
        state.guardando = true;
        state.errorGuardar = null;
      })
      .addCase(updateProducto.fulfilled, (state, action) => {
        state.guardando = false;
        reemplazar(state.itemsAdmin, action.payload);
        reemplazar(state.items, action.payload);
      })
      .addCase(updateProducto.rejected, (state, action) => {
        state.guardando = false;
        state.errorGuardar = SIN_CONEXION;
        if (action.payload) state.errorGuardar = action.payload;
      })
      .addCase(actualizarStock.pending, (state) => {
        state.guardando = true;
        state.errorGuardar = null;
      })
      .addCase(actualizarStock.fulfilled, (state, action) => {
        state.guardando = false;
        reemplazar(state.itemsAdmin, action.payload);
        reemplazar(state.items, action.payload);
      })
      .addCase(actualizarStock.rejected, (state, action) => {
        state.guardando = false;
        state.errorGuardar = SIN_CONEXION;
        if (action.payload) state.errorGuardar = action.payload;
      })
      .addCase(reactivarProducto.pending, (state) => {
        state.guardando = true;
        state.errorGuardar = null;
      })
      .addCase(reactivarProducto.fulfilled, (state, action) => {
        state.guardando = false;
        reemplazar(state.itemsAdmin, action.payload);
        state.itemsEstado = "inicial";
      })
      .addCase(reactivarProducto.rejected, (state, action) => {
        state.guardando = false;
        state.errorGuardar = SIN_CONEXION;
        if (action.payload) state.errorGuardar = action.payload;
      })

      .addCase(deleteProducto.pending, (state) => {
        state.guardando = true;
        state.errorGuardar = null;
      })
      .addCase(deleteProducto.fulfilled, (state, action) => {
        state.guardando = false;
        const index = state.itemsAdmin.findIndex((p) => p.id === action.payload);
        if (index !== -1) state.itemsAdmin[index].activo = false;
        state.items = state.items.filter((p) => p.id !== action.payload);
      })
      .addCase(deleteProducto.rejected, (state, action) => {
        state.guardando = false;
        state.errorGuardar = SIN_CONEXION;
        if (action.payload) state.errorGuardar = action.payload;
      })
      // Después de comprar, el stock puede haber cambiado. Se marca la lista como desactualizada y el kiosco la vuelve a pedir la próxima vez que se entra.
      .addCase(confirmarCompra.fulfilled, (state) => {
        state.itemsEstado = "inicial";
        state.itemsAdminEstado = "inicial";
      })
      .addCase(cerrarSesion, (state) => {
        state.itemsAdmin = [];
        state.itemsAdminEstado = "inicial";
        state.error = null;
      });
  },
});

export default productosSlice.reducer;
