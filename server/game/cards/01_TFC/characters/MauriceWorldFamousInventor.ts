import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: GIVE IT A TRY Whenever this character quests, you pay 2 less for the next item you play this turn. IT WORKS! Whenever you play an item, you may draw a card.

export default class MauriceWorldFamousInventor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '152_TFC',
            internalName: 'maurice_world-famous inventor',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[GIVE IT A TRY] Whenever this character quests, you pay 2 less for the next item you play this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next item played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Item,
                    limit: AbilityLimit.perRound(1),
                    amount: 2,
                }),
            }),
        });

        registrar.addTriggeredAbility({
            title: '[IT WORKS!] Whenever you play an item, you may draw a card.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card !== context.source &&
                    event.card.isItem() &&
                    event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}
