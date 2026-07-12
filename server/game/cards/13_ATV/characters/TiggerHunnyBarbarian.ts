import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Reckless> (This character can't quest and must challenge each turn if able.) \Protective Charge\ Once during your turn, whenever this character challenges another character, you may ready chosen Hunny character. If you do, that character can't quest for the rest of this turn.

export default class TiggerHunnyBarbarian extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '126_ATV',
            internalName: 'tigger_hunny barbarian',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Protective Charge] Once during your turn, whenever this character challenges another character, you may ready chosen Hunny character. If you do, that character can\'t quest for the rest of this turn.',
            optional: true,
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source && !!event.attack.targets[0]?.isCharacter?.(),
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Hunny),
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                    AbilityHelper.immediateEffects.ready({ target: context.target }),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                    }),
                ]),
            },
        });
    }
}
