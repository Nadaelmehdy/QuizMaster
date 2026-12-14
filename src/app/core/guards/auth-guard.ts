
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import {
  AuthService,
  ROUTE_LOGIN_ETUDIANT,
  ROUTE_LOGIN_PROFESSEUR,
  type Role
} from '../services/auth';

export const roleGuard = (...rolesAutorises: Role[]): CanActivateFn => {
  return (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    const user = auth.getUtilisateur();

    if (!user) {
      const seulementProf =
        rolesAutorises.length > 0 &&
        rolesAutorises.every((r) => r === 'PROFESSOR');

      return router.createUrlTree(
        [
          seulementProf
            ? ROUTE_LOGIN_PROFESSEUR
            : ROUTE_LOGIN_ETUDIANT
        ],
        {
          queryParams: { returnUrl: state.url }
        }
      );
    }

    if (
      rolesAutorises.length === 0 ||
      rolesAutorises.includes(user.role)
    ) {
      return true;
    }

    return router.createUrlTree([
      auth.espaceDuRole(user.role)
    ]);
  };
};

export const authGuard: CanActivateFn = roleGuard();
