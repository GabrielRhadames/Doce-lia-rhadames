from django import forms


class BuscaProdutoForm(forms.Form):
    termo = forms.CharField(
        label="Buscar no cardápio",
        required=False,
        max_length=80,
        widget=forms.TextInput(attrs={"placeholder": "Ex.: bolo de chocolate", "autocomplete": "off"}),
    )