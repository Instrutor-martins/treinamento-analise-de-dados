import pandas as pd
import json

# Load dataset
df = pd.read_csv("data/dataset_aula02_exercicio_modafina.csv")

# Clean dates
df['data_venda'] = df['data_venda'].astype(str)

# Calculate faturamento
df['faturamento'] = df['preco'] * df['quantidade']

# Convert to list of dicts
records = df.to_dict(orient='records')

# Write to data.js
with open("data.js", "w", encoding="utf-8") as f:
    f.write("const modafinaData = ")
    json.dump(records, f, ensure_ascii=False, indent=2)
    f.write(";\n")

print("data.js generated successfully with", len(records), "records.")
