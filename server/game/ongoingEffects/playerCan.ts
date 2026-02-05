import { OngoingEffectBuilder } from '../core/ongoingEffect/OngoingEffectBuilder';
import { EffectName } from '../core/Constants';

type IPlayerCanProperties = string;

export function playerCan(permission: IPlayerCanProperties) {
    return OngoingEffectBuilder.player.static(EffectName.AbilityPermissions, permission);
}
