import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TheHornedKingWickedRuler extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '36_WHI',
            internalName: 'the horned king_wicked ruler',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ARISE!] Whenever one of your other characters is banished in a challenge, you may return that card to your hand, then choose and discard a card.',
            optional: true,
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.owner === context.source.owner &&
                    event.defeatSource?.type === DefeatSourceType.Attack
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.returnToHand({ target: context.event.card }),
                AbilityHelper.immediateEffects.discardCardsFromOwnHand({
                    target: context.player,
                    amount: 1
                })
            ])
        });
    }
}
