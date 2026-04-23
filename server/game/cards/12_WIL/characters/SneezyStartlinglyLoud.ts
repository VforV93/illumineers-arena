import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Gesundheit\ When you play this character, chosen character gets +1 {L} this turn.
// flavor_text: "Why did the vine have to have such big flo—ah-AH-CHOO!"

export default class SneezyStartlinglyLoud extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '42_WIL',
            internalName: 'sneezy_startlingly loud',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Gesundheit] When you play this character, chosen character gets +1 <LORE> this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
                }),
            },
        });
    }
}
