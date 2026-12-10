# HOT SPOT D (SAEI Ensino Superior): curadoria de links acadêmicos na web.

from app.core.framework.contracts import SearchQueryRefinerStrategy


class SuperiorSearchRefiner(SearchQueryRefinerStrategy):
    def refinar_termos(self, termos: list[str], contexto: str) -> list[str]:
        contexto_inclusao = (contexto or "").lower()

        precisa_sintese_estruturada = any(
            chave in contexto_inclusao
            for chave in ["tdah", "dislexia", "concentra", "curto", "resumo", "tópico", "breve", "direto", "atenção"]
        )
        prefere_video_visual = any(
            chave in contexto_inclusao
            for chave in ["vídeo", "video", "visual", "assistir", "esquema", "mapa conceitual"]
        )

        sufixo_ajuste = ""
        if precisa_sintese_estruturada and not prefere_video_visual:
            sufixo_ajuste = " síntese conceitual ensino superior"
        elif prefere_video_visual:
            sufixo_ajuste = " aula universitária vídeo explicativo"
        else:
            sufixo_ajuste = " ensino superior"

        return [
            f"{termo.strip()}{sufixo_ajuste}"
            for termo in termos
            if termo and isinstance(termo, str)
        ]