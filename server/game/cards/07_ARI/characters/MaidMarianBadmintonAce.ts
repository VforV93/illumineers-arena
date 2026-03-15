import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, KeywordName, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: GOOD SHOT During an opponent's turn, whenever one of your Ally characters is damaged, deal 1 damage to chosen opposing character. FAIR PLAY Your characters named Lady Kluck gain Resist +1. (Damage dealt to them is reduced by 1.)

export default class MaidMarianBadmintonAce extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '176_ARI',
            internalName: 'maid marian_badminton ace',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[GOOD SHOT] During an opponent\'s turn, whenever one of your Ally characters is damaged, deal 1 damage to chosen opposing character.',
            when: {
                [EventName.OnDamageDealt]: (event, context) =>
                    context.game.actionPhaseActivePlayer === context.player.opponent &&
                    event.card.owner === context.player &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Ally) &&
                    event.amount > 0
                    // && event.type === DamageType.Ability
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.damage({
                    amount: 1
                })
            }
        });

        registrar.addConstantAbility({
            title: '[FAIR PLAY] Your characters named Lady Kluck gain Resist +1.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card.isCharacter() &&
                card.title.toLowerCase() === 'lady kluck',
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({
                keyword: KeywordName.Resist,
                amount: 1
            })
        });
    }
}
