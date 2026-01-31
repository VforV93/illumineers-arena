import { Role } from '../game/core/Constants';

export const checkVariantCardsPermitted = (role: Role | undefined) => {
    return role === Role.Iconic || role === Role.Enchanted;
};