# %% [markdown]
# # Bibliotecas essenciais
# ## NumPy
# Numpy.org tem alguns projetos e estudos de caso de sucesso já realizados com essa biblioteca
# 
# ### instalar a biblioteca
# para instalar a bibliotecas (CTRL + ')
# digitar pip install numpy
# 
# "Requirement already satisfied: numpy" significa que já está adicionado
# 
# ### importar a biblioteca
# depois deve-se importar a biblioteca usando

# %%
#importando a biblioteca numpy: import numpy
# porém como boas praticas, a galera utiliza apenas "np" 
# para isso devemos usar o comando "as"
#ele serve para que chamemos o comando numpy por um outro nome, que no caso será "np" mas poderia ser qualquer um, tipo "cadeira":
#exemplo: import numpy as cadeira
# no exemplo ficaria "cadeira.array"

import numpy as np

# %%
#quantidade de produtos: 10 salgados , 5 chocolates , 3 sucos , 5 refrigerantes
quantidade_produtos = [10,5,3,8]
#custo de cada produto
custo_produtos = [5,10,2,3]
# não consigo multiplicar uma lista pela outra como no exemplo: quantidade_produtos*custo_produtos
#por isso deve-se criar um array:
array_quantidade = np.array(quantidade_produtos)
array_custo = np.array(custo_produtos)
#agora que foram criados arrays, consigo multiplicar um pelo outro
faturamento = array_quantidade * array_custo
#vamos printar
print(faturamento)
#vamos verificar o tipo de cada variavel (array ou list)
#resultado: <class 'numpy.ndarray'> e <class 'list'>
print(type(faturamento))
print(type(quantidade_produtos))

# %%
#gerar um array automático
#1º numero é o inicial,
#2º numero é o final + 1
#3º numero é o intervalo que será gerado o array. por exemplo, de 2 em 2. ou de 3 em 3 (de 1 em 1, não precisa)
np.arange(10,20,2)

# %%
# exercício
# criar duas listas
# 5 produtos (apenas valores)
# a primeira lista, custo do produto.
# a segunda lista, o preço de venda.
# desafia: Calcular o lucro de cada produto

custo = [1,2,3,4,5]
preco_venda = [5,4,8,12,14]

array_custo_produtos = np.array(custo)
array_preco_venda = np.array(preco_venda)

lucro = array_preco_venda - array_custo_produtos

print(f"o lucro do seu primeiro produto é: R$ {lucro[0]},00")
print(f"o lucro do seu segundo produto é: R$ {lucro[1]},00")
print(f"o lucro do seu terceiro produto é: R$ {lucro[2]},00")
print(f"o lucro do seu quarto produto é: R$ {lucro[3]},00")
print(f"o lucro do seu quinto produto é: R$ {lucro[4]},00")

# %%
# com uso da função for

custo = [1,2,3,4,5]
preco_venda = [5,4,8,12,14]

array_custo_produtos = np.array(custo)
array_preco_venda = np.array(preco_venda)

lucro = array_preco_venda - array_custo_produtos

for i in range (len(lucro)):
    print(f"o lucro do produto {i+1} foi de R$ {lucro[i]},00")

# %%
#exibir o maior salário
salarios = np.array([2,3,4,5,6,500])
np.max(salarios)


# %%
#exibir o maior salario sem o type antes
salarios = np.array([2,3,4,5,6,500])
maior_salario = np.max(salarios)
print(maior_salario)

# %%
menor_salario = np.min(salarios)
print(menor_salario)

# %%
media_salarios = np.mean(salarios)
print(f"{media_salarios:.2f}")

# %%
mediana_salarios = np.median(salarios)
print(f"{mediana_salarios}")

# %%
desvio_padrao = np.std(salarios)
print(desvio_padrao)

# %%
#exercício numpy
#criar uma lista de vendas por dia
# vendas = [10,20,45,5,90]
#exibir a maior venda
#exibir a menor venda
#exibir a media de vendas
#exibir a mediana de vendas

# %%
vendas = [10,20,45,5,90]
maior_venda = np.max(vendas)
print(f"sua maior venda diária foi {maior_venda} produtos")
menor_venda = np.min(vendas)
print(f"sua menor venda diária foi {menor_venda} produtos")
media_vendas = np.mean(vendas)
print(f"sua media de vendas diaria foi de {media_vendas} produtos")
mediana_vendas = np.median(vendas)
print(f"a mediana de vendas diárias foi de {mediana_vendas} produtos")

# %%
print(f"A maior quantidade de vendas diária foi de {maior_venda} produtos. \nA menor quantidade de vendas diárias foi de {menor_venda} produtos. \nA média de vendas diária é de {media_vendas} produtos. \nA mediana de vendas diária é de {mediana_vendas} produtos.")


