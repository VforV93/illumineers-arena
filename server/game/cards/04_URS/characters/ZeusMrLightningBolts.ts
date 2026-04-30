import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TARGET PRACTICE Whenever this character challenges another character, he gets +strength equal to the strength of chosen character this turn.
// flavor_text: Ha! Now watch your old man work!

export default class ZeusMrLightningBolts extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '92_URS',
            internalName: 'zeus_mr. lightning bolts',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TARGET PRACTICE] Whenever this character challenges another character, he gets +<STRENGTH> equal to the <STRENGTH> of chosen character this turn.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    event.attack.getAllTargets().some((t) => t.isCharacter()),
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.source,
                    effect: AbilityHelper.ongoingEffects.modifyStats((_card, ctx) => ({
                        strength: (context.target as CharacterCard)?.getStrength() ?? 0,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0,
                    })),
                })),
            },
        });
    }
}
