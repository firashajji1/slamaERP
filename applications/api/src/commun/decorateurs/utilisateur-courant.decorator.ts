import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const UtilisateurCourant = createParamDecorator(
  (champ: string | undefined, context: ExecutionContext) => {
    const requete = context.switchToHttp().getRequest();
    const utilisateur = requete.user;
    return champ ? utilisateur?.[champ] : utilisateur;
  },
);
