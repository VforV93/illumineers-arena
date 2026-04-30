import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: IT WAS YOUR VISION When you play this character, chosen character gains "When this character is banished in a challenge, you may return this card to your hand" this turn.

export default class BrunoMadrigalOutOfTheShadows extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '38_URS',
            internalName: 'bruno madrigal_out of the shadows',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[IT WAS YOUR VISION] When you play this character, chosen character gains "When this character is banished in a challenge, you may return this card to your hand" this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.gainAbility({
                        title: 'When this character is banished in a challenge, you may return this card to your hand.',
                        type: AbilityType.Triggered,
                        optional: true,
                        when: {
                            onCardBanished: (event, abilityContext) =>
                                event.card === abilityContext.source &&
                                event.defeatSource?.type === DefeatSourceType.Attack,
                        },
                        immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                    }),
                })),
            },
        });
    }
}
