# Ajuda: guia do professor E21
"""Cadastro do cliente: o UserCreationForm do Django (usuário e senha duas vezes) com os campos do Usuario."""
from django import forms
from django.conf import settings
from django.contrib.auth.forms import UserCreationForm

from loja.choices import Zona
from loja.formatos import formatar_telefone

from .models import Usuario


class CadastroForm(UserCreationForm):
    class Meta(UserCreationForm.Meta):
        model = Usuario
        fields = ["username", "first_name", "email", "telefone", "endereco", "zona"]
        labels = {
            "username": "Usuário",
            "first_name": "Nome",
            "email": "E-mail",
            "telefone": "Telefone",
            "endereco": "Endereço",
            "zona": "Zona da entrega",
        }
        help_texts = {
            "username": "Para entrar no site. Letras, números e @ . + - _",
            "email": "Opcional.",
            "endereco": "Opcional. Já vem preenchido na encomenda com entrega.",
            "zona": "Opcional. A taxa de entrega depende da zona.",
        }
        widgets = {
            "username": forms.TextInput(attrs={"placeholder": "Ex.: maria.silva", "autocomplete": "username"}),
            "first_name": forms.TextInput(attrs={"placeholder": "Ex.: Maria da Silva", "autocomplete": "name"}),
            "email": forms.EmailInput(attrs={"placeholder": "Ex.: maria@exemplo.com", "autocomplete": "email"}),
            "telefone": forms.TextInput(attrs={"placeholder": "(11) 91234-5678", "data-mascara": "telefone",
                                               "inputmode": "tel", "autocomplete": "tel", "maxlength": "15"}),
            "endereco": forms.TextInput(attrs={"placeholder": "Ex.: Rua Exemplo, 100, apto 12 · Centro",
                                               "autocomplete": "street-address"}),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Nome e telefone são o mínimo para a Dona Lia falar com o cliente; o resto é opcional.
        self.fields["first_name"].required = True
        self.fields["telefone"].required = True
        self.fields["zona"].choices = [("", "Escolha a zona")] + Zona.choices
        self.fields["password1"].widget.attrs["placeholder"] = "Pelo menos 8 caracteres"
        self.fields["password1"].widget.attrs.update({
            "data-avaliar-senha": "",
            "aria-describedby": "id_password1_helptext",
        })
        self.fields["password2"].widget.attrs["placeholder"] = "A mesma senha de novo"
        self.fields["username"].widget.attrs["data-dado-senha"] = ""
        self.fields["first_name"].widget.attrs["data-dado-senha"] = ""
        self.fields["email"].widget.attrs["data-dado-senha"] = ""
        self.fields["password1"].help_text = ""
        self.minimo_senha = next(
            (
                config.get("OPTIONS", {}).get("min_length", 8)
                for config in settings.AUTH_PASSWORD_VALIDATORS
                if config["NAME"] == "django.contrib.auth.password_validation.MinimumLengthValidator"
            ),
            8,
        )

    def clean_telefone(self):
        return formatar_telefone(self.cleaned_data["telefone"])

    @property
    def regras_senha_reprovadas(self):
        codigos = {
            "password_too_similar": "similaridade",
            "password_too_short": "comprimento",
            "password_too_common": "comum",
            "password_entirely_numeric": "numerica",
            "password_mismatch": "confirmacao",
        }
        erros = self.errors.as_data().get("password2", ())
        return [codigos[erro.code] for erro in erros if erro.code in codigos]
