import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: HORSE KICK When you play this character, chosen character gets –2 this turn.
// flavor_text: He pursues his quarry with courage, discipline, and a touch of class.

export default class MaximusRelentlessPursuer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '11_TFC',
            internalName: 'maximus_relentless pursuer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HORSE KICK] When you play this character, chosen character gets -2 this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                }),
            },
        });
    }
}
