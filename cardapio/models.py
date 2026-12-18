from django.db import models

from .choices import Categoria

class Produto(models.Model):
    nome = models.CharField("nome", max_length=80)
    categoria = models.CharField("categoria", max_length=10, choices=Categoria.choices)
    descricao = models.TextField("descrição", blank=True)
    imagem = models.ImageField("imagem", upload_to="produtos/", blank=True, default="")
    preco = models.DecimalField("preço", max_digits=7, decimal_places=2)
    unidade = models.CharField("unidade", max_length=20, default="unidade")
    so_sao_joao = models.BooleanField("só no São João", default=False)
    disponivel = models.BooleanField("disponível", default=True)

    class Meta:
        verbose_name = "produto"
        verbose_name_plural = "produtos"
        ordering = ["categoria", "nome"]

    def __str__(self):
        return self.nome

    def preco_formatado(self):
        return f"R$ {self.preco:.2f}".replace(".", ",")

    def ilustracao(self):
        """Foto local por categoria e sabor, usada quando não há imagem própria."""
        nome = self.nome.casefold()
        if "morango" in nome or "abacaxi" in nome:
            return "img/foto-bolo-morango.jpg"
        if self.categoria == Categoria.FESTA:
            return "img/foto-bolo-festa.jpg"
        if "chocolate" in nome or "brigadeiro" in nome or self.categoria == Categoria.SAO_JOAO:
            return "img/foto-doces-sao-joao.jpg"
        return "img/foto-bolo-pote.jpg"

# Create your models here