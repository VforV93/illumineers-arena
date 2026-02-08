import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RoyalGuardOctopusSoldier extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '52_JAF',
            internalName: 'royal guard_octopus soldier'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[HEAVILY ARMED] Whenever you draw a card, this character gains Challenger +1 this turn. (They get +1 while challenging.)',
            when: {
                onCardsDrawn: (event, context) => event.player === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: context.event.amount })
            }))
        });
    }
}
