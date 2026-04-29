import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Bodyguard (engine-handled) WAIT FOR ME! When you play this character, chosen character gets +1 strength this turn.

export default class DonaldDuckMusketeerSoldier extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '8_URS',
            internalName: 'donald duck_musketeer soldier',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WAIT FOR ME!] When you play this character, chosen character gets +1 <STRENGTH> this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
            },
        });
    }
}
