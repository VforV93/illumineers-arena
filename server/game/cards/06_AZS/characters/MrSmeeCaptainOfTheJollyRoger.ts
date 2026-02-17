import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 4 (You may pay 4 to play this on top of one of your characters named Mr. Smee.) RAISE THE COLORS When you play this character, you may deal damage to chosen character equal to the number of your other Pirate characters in play.

export default class MrSmeeCaptainOfTheJollyRoger extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '176_AZS',
            internalName: 'mr. smee_captain of the jolly roger',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[RAISE THE COLORS] When you play this character, you may deal damage to chosen character equal to the number of your other Pirate characters in play.',
            // optional: true,
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                    amount: context.player.getPlayCharacters().filter(
                        (c) => c.isCharacter() && c.hasSomeSubtype(Subtype.Pirate) && c.uuid !== context.source.uuid
                    ).length
                }))
            }
        });
    }
}
