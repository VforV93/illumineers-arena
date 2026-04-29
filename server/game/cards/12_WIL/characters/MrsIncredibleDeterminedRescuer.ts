import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, EventName, KeywordName, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Shift> 5 {I} \Pull Back\ Your characters gain <Resist> +1. \Regroup\ During your turn, whenever another character is banished in a challenge, you may ready chosen Super character. If you do, they can't quest for the rest of this turn.

export default class MrsIncredibleDeterminedRescuer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '195_WIL',
            internalName: 'mrs. incredible_determined rescuer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Pull Back] Your characters gain Resist +1.',
            matchTarget: (card, context) => card.isCharacter() && card.controller === context.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });

        registrar.addTriggeredAbility({
            title: '[Regroup] During your turn, whenever another character is banished in a challenge, you may ready chosen Super character. If you do, they can\'t quest for the rest of this turn.',
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.defeatSource?.type === DefeatSourceType.Attack,
            },
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Super),
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.ready(),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                    }),
                ]),
            }),
        });
    }
}
