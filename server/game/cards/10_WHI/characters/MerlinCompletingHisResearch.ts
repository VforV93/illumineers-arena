import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MerlinCompletingHisResearch extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '58_WHI',
            internalName: 'merlin_completing his research',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LEGACY OF LEARNING] When this character is banished in a challenge, if he had a card under him, draw 2 cards.',
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.card === context.source &&
                    event.defeatSource?.type === DefeatSourceType.Attack &&
                    event.lastKnownInformation.numberOfCardsUnder > 0,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 }),
        });
    }
}
