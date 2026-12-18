from django.contrib import admin

from .models import Produto

# teste comentário
# Teste da branch 2 (rhadamés push)
# Teste da branch 3 (novo dev push)


@admin.register(Produto)
class ProdutoAdmin(admin.ModelAdmin):
    list_display = ["nome", "categoria", "preco", "unidade", "so_sao_joao", "disponivel"]
    list_filter = ["categoria", "disponivel", "so_sao_joao"]
    search_fields = ["nome", "descricao"]
    list_editable = ["preco", "disponivel"]