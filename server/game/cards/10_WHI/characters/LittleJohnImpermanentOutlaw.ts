import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LittleJohnImpermanentOutlaw extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '92_WHI',
            internalName: 'little john_impermanent outlaw'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[READY TO RASSLE] Whenever you put a card under this character, ready him.',
            when: {
                onPutCardUnder: (event, context) => event.card === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.ready()
        });
    }
}
