import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: ANIMATE BROOM You pay 1 less to play Broom characters. CEASELESS WORKER Whenever one of your Broom characters is banished in a challenge, you may return that card to your hand.
// flavor_text: He always goes for the clean sweep.

export default class MickeyMouseWaywardSorcerer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '51_TFC',
            internalName: 'mickey mouse_wayward sorcerer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[ANIMATE BROOM] You pay 1 less to play Broom characters.',
            targetController: RelativePlayer.Self,
            ongoingEffect: AbilityHelper.ongoingEffects.decreaseCost({
                cardTypeFilter: CardType.Character,
                match: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Broom),
                amount: 1,
            }),
        });

        registrar.addTriggeredAbility({
            title: '[CEASELESS WORKER] Whenever one of your Broom characters is banished in a challenge, you may return that card to your hand.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Broom) &&
                    event.card.controller === context.source.controller &&
                    event.defeatSource?.type === DefeatSourceType.Attack
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand((context) => ({
                target: context.event.card
            }))
        });
    }
}
