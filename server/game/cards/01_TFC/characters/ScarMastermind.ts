import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: INSIDIOUS PLOT When you play this character, chosen opposing character gets –5 this turn.
// flavor_text: The best plans involve a little danger. Just not for me.

export default class ScarMastermind extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '158_TFC',
            internalName: 'scar_mastermind',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[INSIDIOUS PLOT] When you play this character, chosen opposing character gets -5 this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -5, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                }),
            },
        });
    }
}
