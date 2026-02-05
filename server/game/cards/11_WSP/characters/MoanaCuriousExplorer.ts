import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityPermission, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MoanaCuriousExplorer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '155_WSP',
            internalName: 'moana_curious explorer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[ANCESTRAL LEGACY] You can ink cards from your discard.',
            targetController: RelativePlayer.Self,
            ongoingEffect: AbilityHelper.ongoingEffects.playerCan(AbilityPermission.CanInkFromDiscard),
        });
    }
}
