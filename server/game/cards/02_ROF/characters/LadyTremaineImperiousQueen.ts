import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 4 (You may pay 4 to play this on top of one of your characters named Lady Tremaine.) POWER TO RULE AT LAST When you play this character, each opponent chooses and banishes one of their characters.
// flavor_text: The twelfth Rule of Villainy: If you don't have a throne, take one.

export default class LadyTremaineImperiousQueen extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '110_ROF',
            internalName: 'lady tremaine_imperious queen',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[POWER TO RULE AT LAST] When you play this character, each opponent chooses and banishes one of their characters.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                choosingPlayer: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            }),
        });
    }
}
