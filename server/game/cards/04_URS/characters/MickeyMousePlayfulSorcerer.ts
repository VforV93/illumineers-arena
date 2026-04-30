import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Mickey Mouse.) Resist +1 (Damage dealt to this character is reduced by 1.) SWEEP AWAY When you play this character, deal damage to chosen character equal to the number of Broom characters you have in play.

export default class MickeyMousePlayfulSorcerer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '187_URS',
            internalName: 'mickey mouse_playful sorcerer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SWEEP AWAY] When you play this character, deal damage to chosen character equal to the number of Broom characters you have in play.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                    amount: context.player.getPlayCharacters({
                        condition: (c) => c.hasSomeSubtype(Subtype.Broom),
                    }).length,
                })),
            },
        });
    }
}
