import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ScroogeMcDuckSHUSHAgent extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '89_WHI',
            internalName: 'scrooge mcduck_s.h.u.s.h. agent'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[BACKUP PLAN] When you play this character, draw a card, then choose and discard a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw(),
            ifYouDo: {
                title: 'Choose and discard a card',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand(
                    (context) => ({
                        target: context.player,
                        amount: 1
                    })
                )
            }
        });

        registrar.addTriggeredAbility({
            title: '[ON THE MOVE] When this character is challenged, return this card to your hand. (No damage is dealt in that challenge.)',
            when: {
                onAttackDeclared: (event, context) => event.attack.targets[0] === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand()
        });
    }
}