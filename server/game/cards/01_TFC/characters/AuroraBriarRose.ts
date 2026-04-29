import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: DISARMING BEAUTY When you play this character, chosen character gets –2 this turn.
// flavor_text: There was something strange about that voice. Too beautiful to be real... —Prince Phillip

export default class AuroraBriarRose extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '138_TFC',
            internalName: 'aurora_briar rose',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DISARMING BEAUTY] When you play this character, chosen character gets -2 this turn.',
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
