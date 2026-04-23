import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Natural Defense\ When you play this character, chosen opposing character gets -2 {S} this turn.
// flavor_text: "I may be far from home, but I still know how to snare an intruder." —Kida

export default class KidaGuardianOfThePath extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '144_WIL',
            internalName: 'kida_guardian of the path',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Natural Defense] When you play this character, chosen opposing character gets -2 <STRENGTH> this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                }),
            },
        });
    }
}
