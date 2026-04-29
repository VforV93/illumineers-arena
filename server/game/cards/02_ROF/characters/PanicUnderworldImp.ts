import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: I CAN HANDLE IT When you play this character, chosen character gets +2 this turn. If the chosen character is named Pain, he gets +4 instead.
// flavor_text: Who says it's hard to find good help these days? Oh, yeah... ME! —Hades

export default class PanicUnderworldImp extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '87_ROF',
            internalName: 'panic_underworld imp',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[I CAN HANDLE IT] When you play this character, chosen character gets +2 this turn. If the chosen character is named Pain, he gets +4 instead.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                    condition: () => context.target?.isCharacter() && context.target.hasName('Pain'),
                    onTrue: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 4, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                    }),
                    onFalse: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                    }),
                })),
            },
        });
    }
}
