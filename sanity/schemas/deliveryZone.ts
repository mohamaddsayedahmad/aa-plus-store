import { defineField, defineType } from "sanity";

export default defineType({
  name: "deliveryZone",
  title: "Delivery Zone",
  type: "document",
  fields: [
    defineField({ name: "areaName", title: "Area Name (e.g. Beirut)", type: "string", validation: (R) => R.required() }),
    defineField({ name: "feeUSD", title: "Delivery Fee (USD)", type: "number", validation: (R) => R.required().min(0) }),
  ],
  preview: {
    select: { title: "areaName", subtitle: "feeUSD" },
    prepare(selection: Record<string, string>) {
      return { title: selection.title, subtitle: `$${selection.subtitle}` };
    },
  },
});
