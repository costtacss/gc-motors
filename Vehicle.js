const mongoose = require("mongoose");

const VehicleSchema = new mongoose.Schema(
  {
    nome: { type: String, required: true, trim: true },
    marca: { type: String, required: true, trim: true },
    ano: { type: Number, required: true },
    preco: { type: Number, required: true },
    km: { type: Number, default: 0 },
    tipo: {
      type: String,
      enum: ["sedan", "suv", "hatch", "pickup", "coupe", "minivan", "outro"],
      default: "outro",
    },
    imagens: [String],
    descricao: String,
    vendido: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    ficha: {
      motor: String,
      cambio: { type: String, enum: ["manual", "automatico", "cvt", ""] },
      consumo: String,
      combustivel: {
        type: String,
        enum: ["gasolina", "etanol", "flex", "diesel", "eletrico", "hibrido", ""],
      },
      cor: String,
      portas: Number,
    },
  },
  { timestamps: true }
);

// Index para melhorar buscas
VehicleSchema.index({ marca: 1, ano: 1, preco: 1 });

module.exports = mongoose.model("Vehicle", VehicleSchema);
