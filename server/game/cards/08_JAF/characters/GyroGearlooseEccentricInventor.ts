import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive ... I'LL SHOW YOU! When you play this character, chosen opposing character gets -3 this turn.
export default class GyroGearlooseEccentricInventor extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '123_JAF',
            internalName: 'gyro gearloose_eccentric inventor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[I\'LL SHOW YOU!] When you play this character, chosen opposing character gets -3 <STRENGTH> this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: -3,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0,
                    }),
                }),
            },
        });
    }
}
