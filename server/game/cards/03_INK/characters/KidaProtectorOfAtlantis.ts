import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, TargetMode, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Kida.) PERHAPS WE CAN SAVE OUR FUTURE When you play this character, all characters get -3 until the start of your next turn.
// flavor_text: She has been chosen. —King Kashekim Nedakh

export default class KidaProtectorOfAtlantis extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '7_INK',
            internalName: 'kida_protector of atlantis',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[PERHAPS WE CAN SAVE OUR FUTURE] When you play this character, all characters get -3 until the start of your next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                mode: TargetMode.Unlimited,
                canChooseNoCards: true,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.source.controller,
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: -3,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0,
                    }),
                })),
            },
        });
    }
}
